package com.jadmin.system;

import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import static org.assertj.core.api.Assertions.assertThat;

class SystemCenterArchitectureTest {

  @Test
  void applicationScansOwnPackageOnly() {
    SpringBootApplication annotation = SystemCenterApplication.class.getAnnotation(SpringBootApplication.class);
    assertThat(annotation).isNotNull();
    assertThat(annotation.scanBasePackages()).containsExactly("com.jadmin.system");
  }
}
