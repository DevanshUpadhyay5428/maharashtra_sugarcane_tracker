package com.paarth.fmgc_supply_chain_tracker.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;
import jakarta.validation.ConstraintViolationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import java.util.Map;
import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class ApiErrorHandler {
    @ExceptionHandler({IllegalArgumentException.class, MethodArgumentNotValidException.class, ConstraintViolationException.class})
    ResponseEntity<Map<String,String>> badRequest(Exception e){String message=e instanceof MethodArgumentNotValidException validation?validation.getBindingResult().getFieldErrors().stream().findFirst().map(x->x.getField()+" "+x.getDefaultMessage()).orElse("Request validation failed"):e.getMessage();return ResponseEntity.badRequest().body(Map.of("message",message==null?"Request validation failed":message,"error",message==null?"Request validation failed":message));}
    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<Map<String,String>> status(ResponseStatusException e){String message=e.getReason()==null?"Request failed":e.getReason();return ResponseEntity.status(e.getStatusCode()).body(Map.of("message",message,"error",message));}
    @ExceptionHandler(NoResourceFoundException.class)
    ResponseEntity<Map<String,String>> notFound(NoResourceFoundException e){return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message","Resource not found","error","Resource not found"));}
    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> unexpected(Exception e, HttpServletRequest request){
        if (request.getRequestURI().endsWith("/api/events")) return ResponseEntity.noContent().build();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error","Request could not be completed"));
    }
}
