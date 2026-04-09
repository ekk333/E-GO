package com.ego.common.core.util;

import com.ego.common.core.result.PageResult;
import com.baomidou.mybatisplus.core.metadata.IPage;

import java.util.List;

public class PageUtils {

    private PageUtils() {
    }

    public static <T> PageResult<T> toPageResult(IPage<T> page) {
        return PageResult.of(
                page.getTotal(),
                page.getPages(),
                page.getCurrent(),
                page.getSize(),
                page.getRecords()
        );
    }

    public static <T, R> PageResult<R> toPageResult(IPage<T> page, List<R> records) {
        return PageResult.of(
                page.getTotal(),
                page.getPages(),
                page.getCurrent(),
                page.getSize(),
                records
        );
    }
}
