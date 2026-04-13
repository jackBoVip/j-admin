FROM eclipse-temurin:25-jre

WORKDIR /app

COPY target/iam-center-0.1.0-SNAPSHOT.jar app.jar

EXPOSE 18082

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/app.jar"]
