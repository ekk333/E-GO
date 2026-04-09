package com.ego.service.promoter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ego.common.core.enums.AuditStatusEnum;
import com.ego.common.core.enums.StatusEnum;
import com.ego.common.core.exception.BusinessException;
import com.ego.common.core.result.ResultCode;
import com.ego.service.promoter.domain.entity.Promoter;
import com.ego.service.promoter.mapper.PromoterMapper;
import com.ego.service.promoter.service.PromoterService;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class PromoterServiceImpl extends ServiceImpl<PromoterMapper, Promoter> implements PromoterService {

    @Override
    public Promoter getByUserId(Long userId) {
        return getOne(new LambdaQueryWrapper<Promoter>()
                .eq(Promoter::getUserId, userId));
    }

    @Override
    public Promoter getByPromoterCode(String promoterCode) {
        return getOne(new LambdaQueryWrapper<Promoter>()
                .eq(Promoter::getPromoterCode, promoterCode));
    }

    @Override
    public boolean applyPromoter(Long userId, String promoterName, String phone) {
        Promoter existing = getByUserId(userId);
        if (existing != null) {
            throw new BusinessException("您已申请过团长");
        }
        
        Promoter promoter = new Promoter();
        promoter.setUserId(userId);
        promoter.setPromoterCode(generatePromoterCode());
        promoter.setPromoterName(promoterName);
        promoter.setPhone(phone);
        promoter.setStatus(StatusEnum.DISABLED.getCode());
        promoter.setAuditStatus(AuditStatusEnum.PENDING.getCode());
        promoter.setLevel(1);
        promoter.setTotalCommission(BigDecimal.ZERO);
        promoter.setAvailableCommission(BigDecimal.ZERO);
        promoter.setFrozenCommission(BigDecimal.ZERO);
        promoter.setTotalOrders(0);
        promoter.setTotalSales(BigDecimal.ZERO);
        promoter.setTotalCustomers(0);
        promoter.setInviteCode(UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        
        return save(promoter);
    }

    @Override
    public boolean auditPromoter(Long promoterId, Integer auditStatus, String auditRemark) {
        Promoter promoter = getById(promoterId);
        if (promoter == null) {
            throw new BusinessException(ResultCode.PROMOTER_NOT_EXIST);
        }
        
        promoter.setAuditStatus(auditStatus);
        promoter.setAuditRemark(auditRemark);
        promoter.setAuditTime(LocalDateTime.now());
        
        if (AuditStatusEnum.APPROVED.getCode().equals(auditStatus)) {
            promoter.setStatus(StatusEnum.ENABLED.getCode());
        }
        
        return updateById(promoter);
    }

    @Override
    public boolean addCommission(Long promoterId, BigDecimal amount) {
        Promoter promoter = getById(promoterId);
        if (promoter == null) {
            throw new BusinessException(ResultCode.PROMOTER_NOT_EXIST);
        }
        promoter.setTotalCommission(promoter.getTotalCommission().add(amount));
        promoter.setAvailableCommission(promoter.getAvailableCommission().add(amount));
        return updateById(promoter);
    }

    @Override
    public boolean deductCommission(Long promoterId, BigDecimal amount) {
        Promoter promoter = getById(promoterId);
        if (promoter == null) {
            throw new BusinessException(ResultCode.PROMOTER_NOT_EXIST);
        }
        if (promoter.getAvailableCommission().compareTo(amount) < 0) {
            throw new BusinessException("可用佣金不足");
        }
        promoter.setAvailableCommission(promoter.getAvailableCommission().subtract(amount));
        return updateById(promoter);
    }

    private String generatePromoterCode() {
        return "P" + System.currentTimeMillis() % 100000000;
    }
}
