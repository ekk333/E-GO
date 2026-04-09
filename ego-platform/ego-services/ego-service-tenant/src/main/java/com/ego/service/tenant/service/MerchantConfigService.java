package com.ego.service.tenant.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.ego.service.tenant.domain.entity.MerchantConfig;
import java.util.List;

public interface MerchantConfigService extends IService<MerchantConfig> {
    List<MerchantConfig> getListByType(String configType);
    boolean updateConfig(String configKey, String configValue);
    boolean toggleApplyChannel(boolean enabled);
    boolean isApplyChannelEnabled();
}
