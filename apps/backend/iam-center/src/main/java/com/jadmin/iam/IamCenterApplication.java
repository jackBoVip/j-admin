package com.jadmin.iam;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * IAM 中心子应用启动入口。
 */

@MapperScan("com.jadmin.iam.infrastructure.persistence.mapper")
@SpringBootApplication(scanBasePackages = "com.jadmin.iam")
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
