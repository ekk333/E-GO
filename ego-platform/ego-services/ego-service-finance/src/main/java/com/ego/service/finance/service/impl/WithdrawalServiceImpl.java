package com.ego.service.finance.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ego.service.finance.domain.entity.Withdrawal;
import com.ego.service.finance.mapper.WithdrawalMapper;
import com.ego.service.finance.service.WithdrawalService;
import org.springframework.stereotype.Service;

@Service
public class WithdrawalServiceImpl extends ServiceImpl<WithdrawalMapper, Withdrawal> implements WithdrawalService {
}
