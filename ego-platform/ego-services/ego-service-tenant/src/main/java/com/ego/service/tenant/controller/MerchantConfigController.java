package com.ego.service.tenant.controller;

import com.ego.common.core.result.Result;
import com.ego.service.tenant.domain.entity.MerchantConfig;
import com.ego.service.tenant.service.MerchantConfigService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "入驻配置管理")
@RestController
@RequestMapping("/tenant/config")
@RequiredArgsConstructor
public class MerchantConfigController {

    private final MerchantConfigService merchantConfigService;

    @Operation(summary = "查询配置列表")
    @GetMapping("/list")
    public Result<List<MerchantConfig>> list(@RequestParam String type) {
        return Result.success(merchantConfigService.listByType(type));
    }

    @Operation(summary = "保存配置")
    @PostMapping("/save")
    public Result<Void> save(@RequestBody MerchantConfig config) {
        merchantConfigService.save(config);
        return Result.success();
    }

    @Operation(summary = "删除配置")
    @PostMapping("/delete")
    public Result<Void> delete(@RequestParam Long id) {
        merchantConfigService.removeById(id);
        return Result.success();
    }

    @Operation(summary = "保存通道配置")
    @PostMapping("/channel")
    public Result<Void> saveChannel(@RequestBody Map<String, Object> params) {
        merchantConfigService.saveChannel(params);
        return Result.success();
    }
}
