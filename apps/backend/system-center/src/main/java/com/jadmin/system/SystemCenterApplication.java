package com.jadmin.system;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 系统中心子应用启动入口。
 */

@SpringBootApplication(scanBasePackages = "com.jadmin")
public class SystemCenterApplication {

  /**
   * 启动系统中心子应用。
   *
   * @param args 启动参数
   */

  public static void main(String[] args) {
    SpringApplication.run(SystemCenterApplication.class, args);
  }
}
