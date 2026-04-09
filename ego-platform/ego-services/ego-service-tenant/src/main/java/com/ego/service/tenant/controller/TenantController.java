package com.ego.service.tenant.controller;

import com.ego.common.core.result.Result;
import com.ego.service.tenant.domain.entity.Tenant;
import com.ego.service.tenant.service.TenantService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "租户管理")
@RestController
@RequestMapping("/tenant")
@RequiredArgsConstructor
public class TenantController {

    private final TenantService tenantService;

    @Operation(summary = "根据租户编码获取租户信息")
    @GetMapping("/code/{tenantCode}")
    public Result<Tenant> getByCode(@PathVariable String tenantCode) {
        return Result.success(tenantService.getByCode(tenantCode));
    }

    @Operation(summary = "校验租户有效性")
    @GetMapping("/valid/{tenantCode}")
    public Result<Boolean> checkValid(@PathVariable String tenantCode) {
        return Result.success(tenantService.checkTenantValid(tenantCode));
    }

    @Operation(summary = "获取租户详情")
    @GetMapping("/{id}")
    public Result<Tenant> getById(@PathVariable Long id) {
        return Result.success(tenantService.getById(id));
    }
}
