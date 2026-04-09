package com.ego.service.tenant.domain.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("t_merchant_apply")
public class MerchantApply {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String merchantName;

    private String contactName;

    private String phone;

    private String address;

    private String materials;

    private Integer status;

    private String rejectReason;

    private Boolean frozen;

    private LocalDateTime applyTime;

    private LocalDateTime auditTime;

    private Long auditUserId;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
