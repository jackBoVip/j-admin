package com.jadmin.iam;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(scanBasePackages = "com.jadmin")
public class IamCenterApplication {

  public static void main(String[] args) {
    SpringApplication.run(IamCenterApplication.class, args);
  }
}
