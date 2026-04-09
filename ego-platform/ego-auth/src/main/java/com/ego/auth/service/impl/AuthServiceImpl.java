package com.ego.auth.service.impl;

import cn.dev33.satoken.stp.StpUtil;
import cn.hutool.crypto.digest.BCrypt;
import com.ego.auth.domain.dto.LoginDTO;
import com.ego.auth.domain.dto.RegisterDTO;
import com.ego.auth.domain.vo.LoginVO;
import com.ego.auth.service.AuthService;
import com.ego.common.core.constant.CommonConstants;
import com.ego.common.core.enums.StatusEnum;
import com.ego.common.core.exception.BusinessException;
import com.ego.common.core.result.ResultCode;
import com.ego.common.redis.util.RedisUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private static final String SMS_CODE_PREFIX = "sms:code:";
    private static final String CAPTCHA_PREFIX = "captcha:";
    private static final String IMAGE_CAPTCHA_PREFIX = "image:captcha:";
    private static final long SMS_CODE_EXPIRE = 5;
    private static final long CAPTCHA_EXPIRE = 2;
    private static final long IMAGE_CAPTCHA_EXPIRE = 5;

    private static final String ADMIN_USERNAME = "ekke";
    private static final String ADMIN_PASSWORD = "ekke.35678.";

    private final RedisUtils redisUtils;

    @Override
    public LoginVO login(LoginDTO dto) {
        validateCaptcha(dto.getCaptchaKey(), dto.getCaptcha());
        
        Long userId = validateLogin(dto);
        
        StpUtil.login(userId);
        
        LoginVO vo = new LoginVO();
        vo.setUserId(userId);
        vo.setToken(StpUtil.getTokenValue());
        
        return vo;
    }

    @Override
    public void register(RegisterDTO dto) {
        String cacheKey = SMS_CODE_PREFIX + dto.getPhone();
        Object cachedCode = redisUtils.get(cacheKey);
        
        if (cachedCode == null || !dto.getCaptcha().equals(cachedCode.toString())) {
            throw new BusinessException("验证码错误或已过期");
        }
        
        redisUtils.delete(cacheKey);
    }

    @Override
    public void logout() {
        StpUtil.logout();
    }

    @Override
    public String getCaptcha(String phone) {
        String key = CAPTCHA_PREFIX + phone;
        String code = String.valueOf((int) ((Math.random() * 9 + 1) * 100000));
        redisUtils.set(key, code, CAPTCHA_EXPIRE, TimeUnit.MINUTES);
        return code;
    }

    @Override
    public void sendSmsCode(String phone) {
        String key = SMS_CODE_PREFIX + phone;
        String code = String.valueOf((int) ((Math.random() * 9 + 1) * 100000));
        redisUtils.set(key, code, SMS_CODE_EXPIRE, TimeUnit.MINUTES);
    }

    @Override
    public Map<String, String> getImageCaptcha() {
        String captchaKey = UUID.randomUUID().toString();
        String captchaText = generateCaptchaText(4);
        
        redisUtils.set(IMAGE_CAPTCHA_PREFIX + captchaKey, captchaText, IMAGE_CAPTCHA_EXPIRE, TimeUnit.MINUTES);
        
        Map<String, String> result = new HashMap<>();
        result.put("captchaKey", captchaKey);
        result.put("captchaText", captchaText);
        return result;
    }

    private String generateCaptchaText(int length) {
        String chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < length; i++) {
            sb.append(chars.charAt((int) (Math.random() * chars.length())));
        }
        return sb.toString();
    }

    private void validateCaptcha(String captchaKey, String captcha) {
        String cacheKey = IMAGE_CAPTCHA_PREFIX + captchaKey;
        Object cachedCode = redisUtils.get(cacheKey);
        
        if (cachedCode == null) {
            throw new BusinessException("验证码已过期，请重新获取");
        }
        
        if (!captcha.equalsIgnoreCase(cachedCode.toString())) {
            throw new BusinessException("验证码错误");
        }
        
        redisUtils.delete(cacheKey);
    }

    private Long validateLogin(LoginDTO dto) {
        if (ADMIN_USERNAME.equals(dto.getUsername()) && ADMIN_PASSWORD.equals(dto.getPassword())) {
            return 1L;
        }
        throw new BusinessException("用户名或密码错误");
    }
}
