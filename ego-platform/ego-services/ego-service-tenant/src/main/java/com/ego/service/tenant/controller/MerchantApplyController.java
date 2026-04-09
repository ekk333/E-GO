package com.ego.service.tenant.controller;

import com.ego.common.core.result.Result;
import com.ego.service.tenant.domain.entity.MerchantApply;
import com.ego.service.tenant.service.MerchantApplyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "商家入驻管理")
@RestController
@RequestMapping("/tenant/apply")
@RequiredArgsConstructor
public class MerchantApplyController {

    private final MerchantApplyService merchantApplyService;

    @Operation(summary = "查询入驻申请列表")
    @GetMapping("/list")
    public Result<List<MerchantApply>> list(
            @RequestParam(required = false) String merchantName,
            @RequestParam(required = false) String contactName,
            @RequestParam(required = false) String phone,
            @RequestParam(required = false) Integer status,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        return Result.success(merchantApplyService.list(merchantName, contactName, phone, status, page, size));
    }

    @Operation(summary = "查询入驻申请详情")
    @GetMapping("/{id}")
    public Result<MerchantApply> detail(@PathVariable Long id) {
        return Result.success(merchantApplyService.getById(id));
    }

    @Operation(summary = "审核入驻申请")
    @PostMapping("/audit")
    public Result<Void> audit(@RequestBody Map<String, Object> params) {
        Long id = Long.valueOf(params.get("id").toString());
        Integer result = (Integer) params.get("result");
        String reason = (String) params.get("reason");
        merchantApplyService.audit(id, result, reason);
        return Result.success();
    }

    @Operation(summary = "冻结/解封商家")
    @PostMapping("/freeze")
    public Result<Void> freeze(@RequestBody Map<String, Object> params) {
        Long id = Long.valueOf(params.get("id").toString());
        Boolean frozen = (Boolean) params.get("frozen");
        merchantApplyService.freeze(id, frozen);
        return Result.success();
    }

    @Operation(summary = "导出 Excel")
    @PostMapping("/export")
    public Result<String> export(@RequestBody Map<String, Object> params) {
        return Result.success("export-url");
    }
}
