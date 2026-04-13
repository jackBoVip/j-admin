package com.jadmin.auth;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 认证中心子应用启动入口。
 */

@MapperScan("com.jadmin.auth.infrastructure.persistence.mapper")
@SpringBootApplication(scanBasePackages = "com.jadmin.auth")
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
