package com.ego.service.tenant.controller;

import com.ego.common.core.result.Result;
import com.ego.service.tenant.domain.entity.TenantPackage;
import com.ego.service.tenant.service.TenantPackageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "租户套餐管理")
@RestController
@RequestMapping("/tenant/package")
@RequiredArgsConstructor
public class TenantPackageController {

    private final TenantPackageService tenantPackageService;

    @Operation(summary = "查询套餐列表")
    @GetMapping("/list")
    public Result<List<TenantPackage>> list() {
        return Result.success(tenantPackageService.list());
    }

    @Operation(summary = "新增套餐")
    @PostMapping("/add")
    public Result<Void> add(@RequestBody TenantPackage pkg) {
        tenantPackageService.save(pkg);
        return Result.success();
    }

    @Operation(summary = "编辑套餐")
    @PostMapping("/update")
    public Result<Void> update(@RequestBody TenantPackage pkg) {
        tenantPackageService.updateById(pkg);
        return Result.success();
    }

    @Operation(summary = "删除套餐")
    @PostMapping("/delete")
    public Result<Void> delete(@RequestParam Long id) {
        tenantPackageService.removeById(id);
        return Result.success();
    }

    @Operation(summary = "套餐续费")
    @PostMapping("/renewal")
    public Result<Void> renewal(@RequestBody Map<String, Object> params) {
        Long tenantId = Long.valueOf(params.get("tenantId").toString());
        Long packageId = Long.valueOf(params.get("packageId").toString());
        Integer months = (Integer) params.get("months");
        String paymentMethod = (String) params.get("paymentMethod");
        tenantPackageService.renewal(tenantId, packageId, months, paymentMethod);
        return Result.success();
    }

    @Operation(summary = "调整配额")
    @PostMapping("/quota")
    public Result<Void> quota(@RequestBody Map<String, Object> params) {
        Long tenantId = Long.valueOf(params.get("tenantId").toString());
        tenantPackageService.adjustQuota(tenantId, params);
        return Result.success();
    }
}
