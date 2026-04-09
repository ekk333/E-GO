package com.ego.service.product.controller;

import com.ego.common.core.result.Result;
import com.ego.service.product.domain.entity.Product;
import com.ego.service.product.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "商品管理")
@RestController
@RequestMapping("/product")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @Operation(summary = "获取商品详情")
    @GetMapping("/{id}")
    public Result<Product> getById(@PathVariable Long id) {
        return Result.success(productService.getById(id));
    }

    @Operation(summary = "扣减库存")
    @PostMapping("/deduct-stock")
    public Result<Boolean> deductStock(@RequestParam Long productId, @RequestParam Integer quantity) {
        return Result.success(productService.deductStock(productId, quantity));
    }

    @Operation(summary = "增加库存")
    @PostMapping("/add-stock")
    public Result<Boolean> addStock(@RequestParam Long productId, @RequestParam Integer quantity) {
        return Result.success(productService.addStock(productId, quantity));
    }
}
