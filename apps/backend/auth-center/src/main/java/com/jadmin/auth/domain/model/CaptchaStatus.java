package com.jadmin.auth.domain.model;

public enum CaptchaStatus {
  IDLE("idle"),
  VERIFIED("verified"),
  FAILED("failed");

  private final String apiValue;

  CaptchaStatus(String apiValue) {
    this.apiValue = apiValue;
  }

  public String apiValue() {
    return apiValue;
  }

  public static CaptchaStatus fromVerification(boolean verified) {
    return verified ? VERIFIED : FAILED;
  }
}
