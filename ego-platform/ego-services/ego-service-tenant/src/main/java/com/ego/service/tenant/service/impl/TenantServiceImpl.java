package com.ego.service.tenant.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ego.common.core.enums.StatusEnum;
import com.ego.common.core.exception.BusinessException;
import com.ego.common.core.result.ResultCode;
import com.ego.service.tenant.domain.entity.Tenant;
import com.ego.service.tenant.mapper.TenantMapper;
import com.ego.service.tenant.service.TenantService;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;

@Service
public class TenantServiceImpl extends ServiceImpl<TenantMapper, Tenant> implements TenantService {

    @Override
    public Tenant getByCode(String tenantCode) {
        return getOne(new LambdaQueryWrapper<Tenant>()
                .eq(Tenant::getTenantCode, tenantCode));
    }

    @Override
    public boolean checkTenantValid(String tenantCode) {
        Tenant tenant = getByCode(tenantCode);
        if (tenant == null) {
            throw new BusinessException(ResultCode.TENANT_NOT_EXIST);
        }
        if (StatusEnum.DISABLED.getCode().equals(tenant.getStatus())) {
            throw new BusinessException(ResultCode.TENANT_DISABLED);
        }
        if (tenant.getExpireTime() != null && tenant.getExpireTime().isBefore(LocalDateTime.now())) {
            throw new BusinessException(ResultCode.TENANT_EXPIRED);
        }
        return true;
    }
}
