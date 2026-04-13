FROM eclipse-temurin:25-jre

WORKDIR /app

COPY target/system-center-0.1.0-SNAPSHOT.jar app.jar

EXPOSE 18083

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/app.jar"]
