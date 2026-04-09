package com.ego.service.marketing.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ego.service.marketing.domain.entity.Coupon;
import com.ego.service.marketing.mapper.CouponMapper;
import com.ego.service.marketing.service.CouponService;
import org.springframework.stereotype.Service;

@Service
public class CouponServiceImpl extends ServiceImpl<CouponMapper, Coupon> implements CouponService {
}
