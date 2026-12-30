'use client'

import { useState } from 'react'
import { Languages, Bell, ShieldCheck, LogOut } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/providers/auth-provider'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'

export default function SettingsPage() {
  const { logout } = useAuth()

  const [notifications, setNotifications] = useState({
    lessons: true,
    exams: true,
    attendance: false,
    weekly: true,
  })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Cài đặt" description="Tùy chỉnh trải nghiệm của bạn và quản lý tài khoản của bạn." />

      <div className="flex max-w-3xl flex-col gap-6">
        {/* Language */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Languages className="size-4 text-muted-foreground" />
              Ngôn ngữ
            </CardTitle>
            <CardDescription>Chọn cũng không có tác dụng đâu.</CardDescription>
          </CardHeader>
          <CardContent>
            <Select defaultValue="vi" onValueChange={(v) => toast.success(`Language: ${v}`)}>
              <SelectTrigger className="w-full sm:w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="vi">Tiếng Việt</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Bell className="size-4 text-muted-foreground" />
              Thông báo
            </CardTitle>
            <CardDescription>Quyết định những cập nhật bạn nhận được.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            {[
              { key: 'lessons', label: 'Nhắc nhở bài học', desc: 'Bài học chưa đầy đủ và nội dung mới' },
              { key: 'exams', label: 'Thông báo bài kiểm tra', desc: 'Kỳ thi sắp tới và chấm điểm' },
              { key: 'attendance', label: 'Tham dự', desc: 'Lời nhắc đăng ký hàng tuần' },
              { key: 'weekly', label: 'Tóm tắt hàng tuần', desc: 'Thông báo tiến độ của bạn vào Chủ Nhật hàng tuần' },
            ].map((item, i, arr) => (
              <div key={item.key}>
                <div className="flex items-center justify-between py-2.5">
                  <div className="flex flex-col">
                    <Label htmlFor={item.key} className="cursor-pointer">
                      {item.label}
                    </Label>
                    <span className="text-xs text-muted-foreground">{item.desc}</span>
                  </div>
                  <Switch
                    id={item.key}
                    checked={notifications[item.key as keyof typeof notifications]}
                    onCheckedChange={(checked) =>
                      setNotifications((prev) => ({ ...prev, [item.key]: checked }))
                    }
                  />
                </div>
                {i < arr.length - 1 ? <Separator /> : null}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Security */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldCheck className="size-4 text-muted-foreground" />
              Bảo mật 
            </CardTitle>
            <CardDescription>Bảo vệ tài khoản. (không cần làm không có tác dụng gì đâu đổi mật khẩu ở trang hồ sơ)</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex flex-col">
                <span className="text-sm font-medium">Bảo mật 2 lớp</span>
                <span className="text-xs text-muted-foreground">Thêm một lớp bảo mật bổ sung</span>
              </div>
              <Switch onCheckedChange={(c) => toast.success(c ? '2FA enabled' : '2FA disabled')} />
            </div>
            <Button variant="outline" className="w-fit" onClick={() => toast.info('Redirecting to profile')}>
              Đổi mật khẩu (qua trang hồ sơ đổi)
            </Button>
          </CardContent>
        </Card>

        {/* Logout */}
        <Card>
          <CardContent className="flex flex-col gap-3 py-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col">
              <span className="text-sm font-medium">Đăng xuất</span>
              <span className="text-xs text-muted-foreground">
                Đăng xuất khỏi tài khoản MATH-STER của bạn trên thiết bị này
              </span>
            </div>
            <Button variant="destructive" onClick={logout} className="w-fit">
              <LogOut data-icon="inline-start" />
              Đăng xuất
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}