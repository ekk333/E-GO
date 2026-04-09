package com.ego.service.finance.controller;

import com.ego.common.core.result.Result;
import com.ego.service.finance.domain.entity.Withdrawal;
import com.ego.service.finance.service.WithdrawalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "财务管理")
@RestController
@RequestMapping("/finance/withdrawal")
@RequiredArgsConstructor
public class WithdrawalController {

    private final WithdrawalService withdrawalService;

    @Operation(summary = "获取提现详情")
    @GetMapping("/{id}")
    public Result<Withdrawal> getById(@PathVariable Long id) {
        return Result.success(withdrawalService.getById(id));
    }
}
