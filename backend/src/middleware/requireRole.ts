import type { Response, NextFunction }from 'express';
import type { AuthedRequest } from './requireAuth.js';

export function requireRole (...allowedRoles: string[]) {
   return (req: AuthedRequest, res: Response, next: NextFunction) => {
     if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' })
     }
     if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ message: 'you do not hve permission to do this'});
     }
     next();
   }; 
}