package com.ego.common.mybatis.handler;

import com.baomidou.mybatisplus.extension.plugins.handler.TenantLineHandler;
import lombok.extern.slf4j.Slf4j;
import net.sf.jsqlparser.expression.Expression;
import net.sf.jsqlparser.expression.NullValue;
import net.sf.jsqlparser.expression.StringValue;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class TenantHandler implements TenantLineHandler {

    private static final ThreadLocal<String> TENANT_ID = new ThreadLocal<>();

    public static void setTenantId(String tenantId) {
        TENANT_ID.set(tenantId);
    }

    public static void clear() {
        TENANT_ID.remove();
    }

    @Override
    public Expression getTenantId() {
        String tenantId = TENANT_ID.get();
        return tenantId != null ? new StringValue(tenantId) : new NullValue();
    }

    @Override
    public boolean ignoreTable(String tableName) {
        return TENANT_ID.get() == null;
    }
}
