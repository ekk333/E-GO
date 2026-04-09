package com.ego.service.data.controller;

import com.ego.common.core.result.Result;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@Tag(name = "数据统计")
@RestController
@RequestMapping("/data")
@RequiredArgsConstructor
public class DataController {

    @Operation(summary = "获取平台概览数据")
    @GetMapping("/overview")
    public Result<Map<String, Object>> getOverview() {
        Map<String, Object> data = new HashMap<>();
        data.put("totalMerchants", 0);
        data.put("totalUsers", 0);
        data.put("totalOrders", 0);
        data.put("totalSales", 0);
        data.put("totalPromoters", 0);
        return Result.success(data);
    }

    @Operation(summary = "获取订单统计")
    @GetMapping("/order-stats")
    public Result<Map<String, Object>> getOrderStats(
            @RequestParam(required = false) Long merchantId,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        Map<String, Object> data = new HashMap<>();
        return Result.success(data);
    }

    @Operation(summary = "获取商品销售排行")
    @GetMapping("/product-ranking")
    public Result<Map<String, Object>> getProductRanking(
            @RequestParam(required = false) Long merchantId,
            @RequestParam(defaultValue = "10") Integer limit) {
        Map<String, Object> data = new HashMap<>();
        return Result.success(data);
    }
}
