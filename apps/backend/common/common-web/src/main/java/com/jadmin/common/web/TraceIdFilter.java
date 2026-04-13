package com.jadmin.common.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Optional;
import java.util.UUID;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * 为每个请求注入并透传追踪ID。
 */

public class TraceIdFilter extends OncePerRequestFilter {

  /**
   * 追踪ID请求头名称。
   */

  public static final String TRACE_ID_HEADER = "X-Trace-Id";

  @Override
  protected void doFilterInternal(
      HttpServletRequest request,
      HttpServletResponse response,
      FilterChain filterChain
  ) throws ServletException, IOException {
    String traceId = Optional.ofNullable(request.getHeader(TRACE_ID_HEADER))
        .filter(header -> !header.isBlank())
        .orElseGet(() -> UUID.randomUUID().toString());

    response.setHeader(TRACE_ID_HEADER, traceId);
    try {
      TraceIdHolder.runWith(traceId, () -> {
        try {
          filterChain.doFilter(request, response);
        } catch (IOException | ServletException exception) {
          throw new FilterChainExecutionException(exception);
        }
      });
    } catch (FilterChainExecutionException exception) {
      if (exception.getCause() instanceof IOException ioException) {
        throw ioException;
      }
      throw (ServletException) exception.getCause();
    }
  }

  private static final class FilterChainExecutionException extends RuntimeException {

    private FilterChainExecutionException(Exception cause) {
      super(cause);
    }
  }
}
