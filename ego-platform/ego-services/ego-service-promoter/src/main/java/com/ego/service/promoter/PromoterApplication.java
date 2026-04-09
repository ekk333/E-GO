package com.ego.service.promoter;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableDiscoveryClient
@EnableFeignClients
@MapperScan("com.ego.service.promoter.mapper")
public class PromoterApplication {
    public static void main(String[] args) {
        SpringApplication.run(PromoterApplication.class, args);
    }
}
