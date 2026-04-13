/**
 * @file 页头搜索组件。提供全局菜单搜索、最近访问历史与键盘快捷键。
 */
import {
  useCallback,
  type ElementRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';

import type { MenuNode } from '@j-admin/contracts';
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  CloseOutlined,
  DashboardOutlined,
  EnterOutlined,
  SearchOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { Button, Input, Modal } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { toTranslationKey } from '@j-admin/router';
import { useShellStore as useStore } from '@j-admin/store';

/** 最近搜索记录在 `localStorage` 中的 key 前缀。 */
const recentStorageKeyPrefix = 'j-admin:header-search-history';

/** 搜索结果图标映射：menu icon 名称到对应的 Ant Design 图标。 */
const searchResultIconMap = {
  DashboardOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
} as const;

/** 搜索结果条目的数据结构。 */
type SearchResultItem = {
  key: string;
  path: string;
  icon?: string;
  auth?: string[];
  searchTerms?: string[];
  title: string;
  groupTitle: string;
};

function isMacOs() {
  if (typeof navigator === 'undefined') {
    return false;
  }

  return /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function hasPermission(item: { auth?: string[] }, permissions: string[]) {
  if (!item.auth || item.auth.length === 0) {
    return true;
  }

  return item.auth.some((permission) => permissions.includes(permission));
}

function escapeSearchRegExp(char: string) {
  return /[$()*+.?[\\\]^{|}]/.test(char) ? `\\${char}` : char;
}

function normalizeSearchValue(value: string) {
  return value.toLowerCase().replace(/\s+/g, '');
}

function createSearchReg(keyword: string) {
  const pattern = [...normalizeSearchValue(keyword)]
    .map((char) => escapeSearchRegExp(char))
    .join('.*');
  return new RegExp(`.*${pattern}.*`, 'i');
}

function readRecentPaths(storageKey: string) {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const value = window.localStorage.getItem(storageKey);
    if (!value) {
      return [];
    }

    const parsed = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function writeRecentPaths(storageKey: string, paths: string[]) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(storageKey, JSON.stringify(paths));
}

function localizeTitle(
  menu: MenuNode,
  translate: (key: string, options?: Record<string, unknown>) => string,
) {
  return translate(toTranslationKey(menu.titleKey));
}

function flattenMenuTree(
  menus: MenuNode[],
  translate: (key: string, options?: Record<string, unknown>) => string,
  parentTitle?: string,
): SearchResultItem[] {
  return menus.flatMap((menu) => {
    const title = localizeTitle(menu, translate);
    const currentGroupTitle = parentTitle ?? title;
    const currentItem: SearchResultItem = {
      key: menu.key,
      path: menu.path,
      icon: menu.icon,
      auth: menu.auth,
      searchTerms: menu.searchTerms,
      title,
      groupTitle: currentGroupTitle,
    };

    return [
      currentItem,
      ...(menu.children
        ? flattenMenuTree(menu.children, translate, currentGroupTitle)
        : []),
    ];
  });
}

/**
 * 页头搜索组件。
 * @returns 渲染后的页头搜索 UI。
 */
export function HeaderSearch() {
  const { t } = useTranslation(['common', 'menu', 'user', 'order', 'system']);
  const navigate = useNavigate();
  const permissions = useStore((state) => state.permissions);
  const serviceMenuTree = useStore((state) => state.menuTree);
  const menuTreeResolved = useStore((state) => state.menuTreeResolved);
  const searchInputRef = useRef<ElementRef<typeof Input> | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const isMac = isMacOs();
  const storageKey = useMemo(
    () =>
      `${recentStorageKeyPrefix}:${
        typeof window === 'undefined' ? 'host' : window.location.host
      }`,
    [],
  );
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentPaths, setRecentPaths] = useState<string[]>(() =>
    readRecentPaths(storageKey),
  );
  const activeMenuTree = menuTreeResolved ? serviceMenuTree : [];

  const localizedItems = useMemo<SearchResultItem[]>(
    () =>
      flattenMenuTree(activeMenuTree, (key) => t(key))
        .filter((item) => hasPermission(item, permissions))
        .filter((item) => item.path),
    [activeMenuTree, permissions, t],
  );
  const localizedItemRegistry = useMemo(
    () =>
      localizedItems.reduce<Record<string, SearchResultItem>>(
        (registry, item) => {
          registry[item.path] = item;
          return registry;
        },
        {},
      ),
    [localizedItems],
  );
  const historyItems = useMemo(
    () =>
      recentPaths
        .map((path) => localizedItemRegistry[path])
        .filter((item): item is SearchResultItem => Boolean(item)),
    [localizedItemRegistry, recentPaths],
  );
  const visibleItems = useMemo(() => {
    const trimmedKeyword = normalizeSearchValue(keyword);

    if (!trimmedKeyword) {
      return historyItems;
    }

    const reg = createSearchReg(trimmedKeyword);

    return localizedItems.filter((item) => {
      const searchCandidates = [
        normalizeSearchValue(item.title),
        normalizeSearchValue(item.groupTitle),
        ...(item.searchTerms ?? []).map((term) => normalizeSearchValue(term)),
      ];

      return searchCandidates.some((candidate) => reg.test(candidate));
    });
  }, [historyItems, keyword, localizedItems]);
  const activeResultIndex =
    visibleItems.length === 0
      ? -1
      : Math.min(activeIndex, visibleItems.length - 1);

  useEffect(() => {
    writeRecentPaths(storageKey, recentPaths);
  }, [recentPaths, storageKey]);

  useEffect(() => {
    if (!open) {
      return;
    }

    window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
  }, [open]);

  const handleSelect = useCallback(
    (item: SearchResultItem) => {
      setRecentPaths((currentValue) => [
        item.path,
        ...currentValue.filter((path) => path !== item.path),
      ]);
      setOpen(false);
      setKeyword('');
      setActiveIndex(0);
      navigate(item.path);
    },
    [navigate],
  );

  useEffect(() => {
    const handleHotKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((currentValue) => {
          const nextValue = !currentValue;
          if (!nextValue) {
            setKeyword('');
          }
          return nextValue;
        });
        setActiveIndex(0);
      }
    };

    window.addEventListener('keydown', handleHotKey);

    return () => {
      window.removeEventListener('keydown', handleHotKey);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePanelKeys = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        setKeyword('');
        setActiveIndex(0);
        return;
      }

      if (visibleItems.length === 0) {
        return;
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((currentValue) =>
          currentValue >= visibleItems.length - 1 ? 0 : currentValue + 1,
        );
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((currentValue) =>
          currentValue <= 0 ? visibleItems.length - 1 : currentValue - 1,
        );
      }

      if (event.key === 'Enter') {
        event.preventDefault();
        const nextItem = visibleItems[activeResultIndex];
        if (nextItem) {
          handleSelect(nextItem);
        }
      }
    };

    window.addEventListener('keydown', handlePanelKeys);

    return () => {
      window.removeEventListener('keydown', handlePanelKeys);
    };
  }, [activeResultIndex, handleSelect, open, visibleItems]);

  useEffect(() => {
    if (activeResultIndex < 0) {
      return;
    }

    const currentElement = resultsRef.current?.querySelector<HTMLElement>(
      `[data-search-item="${activeResultIndex}"]`,
    );
    currentElement?.scrollIntoView({ block: 'nearest' });
  }, [activeResultIndex]);

  function handleRemoveHistory(
    event: ReactMouseEvent<HTMLElement>,
    path: string,
  ) {
    event.stopPropagation();
    setRecentPaths((currentValue) =>
      currentValue.filter((item) => item !== path),
    );
  }

  function handleMouseEnter(index: number) {
    setActiveIndex(index);
  }

  function renderResultIcon(icon: SearchResultItem['icon']) {
    if (!icon) {
      return <SearchOutlined />;
    }

    const IconComponent =
      searchResultIconMap[icon as keyof typeof searchResultIconMap] ??
      SearchOutlined;

    return <IconComponent />;
  }

  function handleInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      event.key === 'Enter'
    ) {
      event.preventDefault();
    }
  }

  return (
    <>
      <button
        type="button"
        className="layout-search-trigger"
        aria-label={t('common:search')}
        onClick={() => {
          setOpen((currentValue) => !currentValue);
          setActiveIndex(0);
          if (open) {
            setKeyword('');
          }
        }}
      >
        <SearchOutlined className="layout-search-trigger-icon" />
        <span className="layout-search-trigger-copy">{t('common:search')}</span>
        <span className="layout-search-trigger-shortcut" aria-hidden="true">
          <span>{isMac ? '⌘' : 'Ctrl'}</span>
          <kbd>K</kbd>
        </span>
      </button>
      <Modal
        open={open}
        width={640}
        centered
        closable={false}
        destroyOnHidden
        footer={
          <div className="layout-search-footer">
            <span className="layout-search-footer-item">
              <EnterOutlined />
              {t('common:searchSelect')}
            </span>
            <span className="layout-search-footer-item">
              <ArrowUpOutlined />
              <ArrowDownOutlined />
              {t('common:searchNavigateHint')}
            </span>
            <span className="layout-search-footer-item">
              <CloseOutlined />
              {t('common:searchCloseHint')}
            </span>
          </div>
        }
        title={
          <div className="layout-search-modal-title">
            <SearchOutlined className="layout-search-modal-title-icon" />
            <Input
              ref={searchInputRef}
              value={keyword}
              variant="borderless"
              placeholder={t('common:searchPlaceholder')}
              className="layout-search-modal-input"
              onChange={(event) => {
                setKeyword(event.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleInputKeyDown}
            />
          </div>
        }
        className="layout-search-modal"
        onCancel={() => {
          setOpen(false);
          setKeyword('');
          setActiveIndex(0);
        }}
      >
        <div className="layout-search-results" ref={resultsRef}>
          {!keyword.trim() && historyItems.length > 0 ? (
            <div className="layout-search-results-caption">
              {t('common:searchRecent')}
            </div>
          ) : null}
          {visibleItems.length > 0 ? (
            <div className="layout-search-results-list" role="listbox">
              {visibleItems.map((item, index) => (
                <div
                  key={item.key}
                  role="option"
                  aria-selected={activeResultIndex === index}
                  data-search-item={index}
                  className={`layout-search-result${
                    activeResultIndex === index
                      ? ' layout-search-result-active'
                      : ''
                  }`}
                  onClick={() => {
                    handleSelect(item);
                  }}
                  onMouseEnter={() => {
                    handleMouseEnter(index);
                  }}
                >
                  <span className="layout-search-result-icon">
                    {renderResultIcon(item.icon)}
                  </span>
                  <span className="layout-search-result-copy">
                    <span className="layout-search-result-title">
                      {item.title}
                    </span>
                    <span className="layout-search-result-meta">
                      {item.groupTitle}
                    </span>
                  </span>
                  {!keyword.trim() ? (
                    <Button
                      type="text"
                      size="small"
                      shape="circle"
                      className="layout-search-history-remove"
                      aria-label={item.title}
                      icon={<CloseOutlined />}
                      onClick={(event) => {
                        handleRemoveHistory(event, item.path);
                      }}
                    />
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <div className="layout-search-empty">
              <SearchOutlined className="layout-search-empty-icon" />
              <div className="layout-search-empty-copy">
                {keyword.trim()
                  ? t('common:searchNoResults')
                  : t('common:searchNoRecent')}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
