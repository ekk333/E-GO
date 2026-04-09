package com.ego.service.tenant.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.ego.service.tenant.domain.dto.MerchantApplyDTO;
import com.ego.service.tenant.domain.dto.MerchantAuditDTO;
import com.ego.service.tenant.domain.dto.MerchantQueryDTO;
import com.ego.service.tenant.domain.entity.MerchantApply;
import com.ego.service.tenant.domain.vo.MerchantApplyVO;

public interface MerchantApplyService extends IService<MerchantApply> {
    Page<MerchantApplyVO> pageList(MerchantQueryDTO query);
    MerchantApplyVO getDetail(Long id);
    boolean submitApply(MerchantApplyDTO dto);
    boolean audit(MerchantAuditDTO dto);
    boolean exportExcel(MerchantQueryDTO query);
}
