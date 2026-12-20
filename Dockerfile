FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /build
COPY pom.xml mvnw ./
COPY .mvn .mvn
RUN chmod +x mvnw && ./mvnw -B dependency:go-offline
COPY src src
RUN ./mvnw -B -Dmaven.test.skip=true package

FROM eclipse-temurin:25-jre
WORKDIR /app
RUN useradd --system --uid 10001 --create-home app
COPY --from=build --chown=10001:10001 /build/target/*.jar /app/app.jar
RUN java -Djarmode=tools -jar /app/app.jar extract --destination /app/extracted \
    && chown -R 10001:10001 /app/extracted \
    && rm -f /app/app.jar
USER 10001
EXPOSE 8080
ENV SPRING_PROFILES_ACTIVE=google,prod,postgres
ENTRYPOINT ["java", "-XX:TieredStopAtLevel=1", "-Djava.security.egd=file:/dev/./urandom", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/extracted/app.jar"]
