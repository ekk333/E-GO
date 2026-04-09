package com.ego.common.core.util;

import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

public class IdGenerator {

    private IdGenerator() {
    }

    public static String uuid() {
        return UUID.randomUUID().toString().replace("-", "");
    }

    public static String orderNo(String prefix) {
        long timestamp = System.currentTimeMillis();
        int random = ThreadLocalRandom.current().nextInt(1000, 9999);
        return prefix + timestamp + random;
    }

    public static String payNo() {
        return orderNo("PAY");
    }

    public static String refundNo() {
        return orderNo("REF");
    }
}
