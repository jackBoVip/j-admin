package com.jadmin.auth.domain.model;

/**
 * 定义滑块验证码挑战在认证流程中的状态。
 */

public enum CaptchaStatus {
  IDLE("idle"),
  VERIFIED("verified"),
  FAILED("failed");

  private final String apiValue;

  CaptchaStatus(String apiValue) {
    this.apiValue = apiValue;
  }

  /**
   * 返回暴露给前端的状态值。
   *
   * @return 验证码状态值
   */

  public String apiValue() {
    return apiValue;
  }

  /**
   * 根据校验结果映射验证码状态。
   *
   * @param verified 是否校验通过
   * @return 对应的验证码状态
   */

  public static CaptchaStatus fromVerification(boolean verified) {
    return verified ? VERIFIED : FAILED;
  }
}
