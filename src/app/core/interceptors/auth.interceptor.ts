import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth'; // (هنفترض إن عندك السيرفيس دي)

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  
  // (هنجيب التوكن من السيرفيس أو localStorage)
  // (أنا هفترض إنك بتخزنه بالاسم ده زي ما عملنا قبل كده)
  const token = localStorage.getItem('authToken'); 

  // 1. لو مفيش توكن (زي في صفحة اللوجن)، عدي الطلب
  if (!token) {
    return next(req);
  }

  // 2. لو فيه توكن، انسخ الطلب وضيف الـ Header
  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  // 3. ابعت الطلب الجديد (اللي فيه التوكن)
  return next(authReq);
};