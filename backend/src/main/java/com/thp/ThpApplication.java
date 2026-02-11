
package com.thp;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class ThpApplication {
    public static void main(String[] args) {
        SpringApplication.run(ThpApplication.class, args);
    }
}
