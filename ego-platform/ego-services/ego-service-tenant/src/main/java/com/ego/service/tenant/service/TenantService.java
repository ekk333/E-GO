package com.ego.service.tenant.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.ego.service.tenant.domain.entity.Tenant;

public interface TenantService extends IService<Tenant> {
    Tenant getByCode(String tenantCode);
    boolean checkTenantValid(String tenantCode);
}
