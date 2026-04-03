package com.recast;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class ReCastApplication {
    public static void main(String[] args) {
        SpringApplication.run(ReCastApplication.class, args);
    }
}
