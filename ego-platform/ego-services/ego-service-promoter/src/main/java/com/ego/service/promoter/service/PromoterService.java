package com.ego.service.promoter.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.ego.service.promoter.domain.entity.Promoter;
import java.math.BigDecimal;

public interface PromoterService extends IService<Promoter> {
    Promoter getByUserId(Long userId);
    Promoter getByPromoterCode(String promoterCode);
    boolean applyPromoter(Long userId, String promoterName, String phone);
    boolean auditPromoter(Long promoterId, Integer auditStatus, String auditRemark);
    boolean addCommission(Long promoterId, BigDecimal amount);
    boolean deductCommission(Long promoterId, BigDecimal amount);
}
