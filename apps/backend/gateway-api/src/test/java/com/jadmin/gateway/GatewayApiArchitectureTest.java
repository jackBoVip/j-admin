package com.jadmin.gateway;

import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import static org.assertj.core.api.Assertions.assertThat;

class GatewayApiArchitectureTest {

  @Test
  void applicationScansOwnPackageOnly() {
    SpringBootApplication annotation = GatewayApiApplication.class.getAnnotation(SpringBootApplication.class);
    assertThat(annotation).isNotNull();
    assertThat(annotation.scanBasePackages()).containsExactly("com.jadmin.gateway");
  }
}
