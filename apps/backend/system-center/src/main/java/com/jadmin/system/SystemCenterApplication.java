package com.jadmin.system;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 系统中心子应用启动入口。
 */

@MapperScan("com.jadmin.system.infrastructure.persistence.mapper")
@SpringBootApplication(scanBasePackages = "com.jadmin.system")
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
