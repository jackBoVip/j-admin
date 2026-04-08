package com.jadmin.auth;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 认证中心子应用启动入口。
 */

@SpringBootApplication(scanBasePackages = "com.jadmin")
public class AuthCenterApplication {

  /**
   * 启动认证中心子应用。
   *
   * @param args 启动参数
   */

  public static void main(String[] args) {
    SpringApplication.run(AuthCenterApplication.class, args);
  }
}
