package com.ego.service.message.domain.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.ego.common.core.domain.TenantEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("msg_notification")
public class Notification extends TenantEntity {
    private Long userId;
    private String title;
    private String content;
    private Integer type;
    private Integer isRead;
    private String bizType;
    private Long bizId;
}
