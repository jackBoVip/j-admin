package com.jadmin.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 网关子应用启动入口。
 */

@SpringBootApplication(scanBasePackages = "com.jadmin.gateway")
public class GatewayApiApplication {

  /**
   * 启动网关子应用。
   *
   * @param args 启动参数
   */

  public static void main(String[] args) {
    SpringApplication.run(GatewayApiApplication.class, args);
  }
}
