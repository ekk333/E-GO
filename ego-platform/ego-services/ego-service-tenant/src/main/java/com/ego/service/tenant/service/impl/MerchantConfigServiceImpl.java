package com.ego.service.tenant.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ego.service.tenant.domain.entity.MerchantConfig;
import com.ego.service.tenant.mapper.MerchantConfigMapper;
import com.ego.service.tenant.service.MerchantConfigService;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MerchantConfigServiceImpl extends ServiceImpl<MerchantConfigMapper, MerchantConfig> implements MerchantConfigService {

    private static final String APPLY_CHANNEL_KEY = "apply_channel_enabled";

    @Override
    public List<MerchantConfig> getListByType(String configType) {
        return list(new LambdaQueryWrapper<MerchantConfig>()
                .eq(MerchantConfig::getConfigType, configType)
                .orderByAsc(MerchantConfig::getSort));
    }

    @Override
    public boolean updateConfig(String configKey, String configValue) {
        return update(new LambdaUpdateWrapper<MerchantConfig>()
                .eq(MerchantConfig::getConfigKey, configKey)
                .set(MerchantConfig::getConfigValue, configValue));
    }

    @Override
    public boolean toggleApplyChannel(boolean enabled) {
        return updateConfig(APPLY_CHANNEL_KEY, String.valueOf(enabled));
    }

    @Override
    public boolean isApplyChannelEnabled() {
        MerchantConfig config = getOne(new LambdaQueryWrapper<MerchantConfig>()
                .eq(MerchantConfig::getConfigKey, APPLY_CHANNEL_KEY));
        return config != null && "true".equals(config.getConfigValue());
    }
}
