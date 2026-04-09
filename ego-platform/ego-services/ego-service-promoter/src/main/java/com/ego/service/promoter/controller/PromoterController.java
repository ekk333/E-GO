package com.ego.service.promoter.controller;

import com.ego.common.core.result.Result;
import com.ego.service.promoter.domain.entity.Promoter;
import com.ego.service.promoter.service.PromoterService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "全民团长管理")
@RestController
@RequestMapping("/promoter")
@RequiredArgsConstructor
public class PromoterController {

    private final PromoterService promoterService;

    @Operation(summary = "申请成为团长")
    @PostMapping("/apply")
    public Result<Boolean> applyPromoter(@RequestParam Long userId,
                                         @RequestParam String promoterName,
                                         @RequestParam String phone) {
        return Result.success(promoterService.applyPromoter(userId, promoterName, phone));
    }

    @Operation(summary = "审核团长")
    @PostMapping("/audit")
    public Result<Boolean> auditPromoter(@RequestParam Long promoterId,
                                         @RequestParam Integer auditStatus,
                                         @RequestParam(required = false) String auditRemark) {
        return Result.success(promoterService.auditPromoter(promoterId, auditStatus, auditRemark));
    }

    @Operation(summary = "根据用户ID获取团长信息")
    @GetMapping("/user/{userId}")
    public Result<Promoter> getByUserId(@PathVariable Long userId) {
        return Result.success(promoterService.getByUserId(userId));
    }

    @Operation(summary = "根据团长编码获取团长信息")
    @GetMapping("/code/{promoterCode}")
    public Result<Promoter> getByPromoterCode(@PathVariable String promoterCode) {
        return Result.success(promoterService.getByPromoterCode(promoterCode));
    }

    @Operation(summary = "获取团长详情")
    @GetMapping("/{id}")
    public Result<Promoter> getById(@PathVariable Long id) {
        return Result.success(promoterService.getById(id));
    }
}
