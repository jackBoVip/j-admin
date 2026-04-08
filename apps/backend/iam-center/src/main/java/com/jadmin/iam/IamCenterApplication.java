package com.jadmin.iam;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * IAM 中心子应用启动入口。
 */

@SpringBootApplication(scanBasePackages = "com.jadmin")
public class IamCenterApplication {

  /**
   * 启动 IAM 中心子应用。
   *
   * @param args 启动参数
   */

  public static void main(String[] args) {
    SpringApplication.run(IamCenterApplication.class, args);
  }
}
