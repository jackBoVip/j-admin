package com.jadmin.iam;

import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import static org.assertj.core.api.Assertions.assertThat;

class IamCenterArchitectureTest {

  @Test
  void applicationScansOwnPackageOnly() {
    SpringBootApplication annotation = IamCenterApplication.class.getAnnotation(SpringBootApplication.class);
    assertThat(annotation).isNotNull();
    assertThat(annotation.scanBasePackages()).containsExactly("com.jadmin.iam");
  }
}
