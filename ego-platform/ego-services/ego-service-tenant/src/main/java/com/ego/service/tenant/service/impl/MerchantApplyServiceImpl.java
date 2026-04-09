package com.ego.service.tenant.service.impl;

import cn.hutool.core.bean.BeanUtil;
import cn.hutool.core.util.IdUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ego.common.core.enums.AuditStatusEnum;
import com.ego.common.core.exception.BusinessException;
import com.ego.service.tenant.domain.dto.MerchantApplyDTO;
import com.ego.service.tenant.domain.dto.MerchantAuditDTO;
import com.ego.service.tenant.domain.dto.MerchantQueryDTO;
import com.ego.service.tenant.domain.entity.MerchantApply;
import com.ego.service.tenant.domain.vo.MerchantApplyVO;
import com.ego.service.tenant.mapper.MerchantApplyMapper;
import com.ego.service.tenant.service.MerchantApplyService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MerchantApplyServiceImpl extends ServiceImpl<MerchantApplyMapper, MerchantApply> implements MerchantApplyService {

    @Override
    public Page<MerchantApplyVO> pageList(MerchantQueryDTO query) {
        Page<MerchantApply> page = new Page<>(query.getPageNum(), query.getPageSize());
        LambdaQueryWrapper<MerchantApply> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(query.getMerchantName())) {
            wrapper.like(MerchantApply::getMerchantName, query.getMerchantName());
        }
        if (StringUtils.hasText(query.getContactName())) {
            wrapper.like(MerchantApply::getContactName, query.getContactName());
        }
        if (StringUtils.hasText(query.getContactPhone())) {
            wrapper.like(MerchantApply::getContactPhone, query.getContactPhone());
        }
        if (query.getStatus() != null) {
            wrapper.eq(MerchantApply::getStatus, query.getStatus());
        }
        wrapper.orderByDesc(MerchantApply::getCreateTime);
        
        Page<MerchantApply> result = page(page, wrapper);
        
        Page<MerchantApplyVO> voPage = new Page<>();
        voPage.setCurrent(result.getCurrent());
        voPage.setSize(result.getSize());
        voPage.setTotal(result.getTotal());
        voPage.setPages(result.getPages());
        
        List<MerchantApplyVO> voList = result.getRecords().stream()
                .map(this::convertToVO)
                .collect(Collectors.toList());
        voPage.setRecords(voList);
        
        return voPage;
    }

    @Override
    public MerchantApplyVO getDetail(Long id) {
        MerchantApply apply = getById(id);
        if (apply == null) {
            throw new BusinessException("入驻申请不存在");
        }
        return convertToVO(apply);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean submitApply(MerchantApplyDTO dto) {
        MerchantApply apply = new MerchantApply();
        BeanUtil.copyProperties(dto, apply);
        apply.setMerchantCode("M" + IdUtil.getSnowflakeNextIdStr());
        apply.setStatus(AuditStatusEnum.PENDING.getCode());
        if (dto.getMaterials() != null) {
            apply.setMaterials(String.join(",", dto.getMaterials()));
        }
        return save(apply);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean audit(MerchantAuditDTO dto) {
        MerchantApply apply = getById(dto.getApplyId());
        if (apply == null) {
            throw new BusinessException("入驻申请不存在");
        }
        if (!AuditStatusEnum.PENDING.getCode().equals(apply.getStatus())) {
            throw new BusinessException("该申请已审核，不能重复审核");
        }
        
        apply.setStatus(dto.getStatus());
        apply.setAuditRemark(dto.getAuditRemark());
        apply.setAuditTime(LocalDateTime.now());
        
        if (AuditStatusEnum.APPROVED.getCode().equals(dto.getStatus())) {
            apply.setTenantId(createTenant(apply));
        }
        
        return updateById(apply);
    }

    @Override
    public boolean exportExcel(MerchantQueryDTO query) {
        return true;
    }

    private MerchantApplyVO convertToVO(MerchantApply apply) {
        MerchantApplyVO vo = new MerchantApplyVO();
        BeanUtil.copyProperties(apply, vo);
        if (StringUtils.hasText(apply.getMaterials())) {
            vo.setMaterials(List.of(apply.getMaterials().split(",")));
        }
        return vo;
    }

    private Long createTenant(MerchantApply apply) {
        return IdUtil.getSnowflakeNextId();
    }
}
