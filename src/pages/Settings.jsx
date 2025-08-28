import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast, Toaster } from 'sonner';

export default function Settings() {
    const [notificationEmail, setNotificationEmail] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const currentUser = await User.me();
                if (currentUser && currentUser.notification_email) {
                    setNotificationEmail(currentUser.notification_email);
                }
            } catch (error) {
                console.error("無法獲取用戶資料:", error);
            }
            setIsLoading(false);
        };
        fetchUserData();
    }, []);

    const handleSave = async () => {
        try {
            await User.updateMyUserData({ notification_email: notificationEmail });
            toast.success('設定已成功儲存！');
        } catch (error) {
            console.error("儲存設定時發生錯誤:", error);
            toast.error('儲存失敗，請稍後再試。');
        }
    };

    if (isLoading) {
        return <div>載入中...</div>;
    }

    return (
        <>
            <Toaster position="top-center" richColors />
            <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
                <div className="max-w-2xl mx-auto">
                    <h1 className="text-3xl font-bold text-slate-900 mb-8">系統設定</h1>
                    <Card>
                        <CardHeader>
                            <CardTitle>通知設定</CardTitle>
                            <CardDescription>
                                設定接收保固到期提醒的電子郵件地址。系統會在保固到期前30天發送提醒。
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="notification-email">通知郵箱地址</Label>
                                <Input
                                    id="notification-email"
                                    type="email"
                                    placeholder="your-email@example.com"
                                    value={notificationEmail}
                                    onChange={(e) => setNotificationEmail(e.target.value)}
                                />
                            </div>
                            <Button onClick={handleSave}>儲存設定</Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}