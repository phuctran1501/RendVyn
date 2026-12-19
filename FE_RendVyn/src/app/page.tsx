import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { ORDER_STATUS } from '@/constants/statuses';
import {
  formatDateTimeVN,
  formatDimensionsCm,
  formatVnd,
} from '@/utils/format';

// Trang tạm để kiểm tra token, font và component nền. T-16 thay bằng trang chủ thật.
export default function FoundationPreviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-12 md:px-6 lg:px-8">
      <header className="flex flex-col gap-3">
        <p className="text-label text-accent-strong">RENDVYN</p>
        <h1 className="text-display text-ink-strong">
          Mọi món đồ đều có chỗ, Ề Ộ Ữ Ẵ
        </h1>
        <p className="max-w-prose text-muted">
          Trang tạm để kiểm tra font, màu và component nền của giao diện.
        </p>
      </header>

      <section aria-label="Nút" className="flex flex-wrap gap-3">
        <Button>Nút chính</Button>
        <Button variant="secondary">Nút phụ</Button>
        <Button variant="danger">Nút nguy hiểm</Button>
        <Button disabled>Vô hiệu hóa</Button>
        <Button isLoading>Đang gửi</Button>
      </section>

      <section aria-label="Huy hiệu" className="flex flex-wrap gap-3">
        {Object.entries(ORDER_STATUS).map(([status, { label, tone }]) => (
          <Badge key={status} tone={tone}>
            {label}
          </Badge>
        ))}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Định dạng dữ liệu</CardTitle>
            <CardDescription>Tiền, kích thước và giờ Việt Nam</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <p className="text-headline text-primary">{formatVnd(3200000)}</p>
            <p>{formatDimensionsCm(120, 60, 45)}</p>
            <p>{formatDateTimeVN('2026-12-31T18:30:00Z')}</p>
          </CardContent>
          <CardFooter>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="secondary">Mở hộp thoại</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Hộp thoại mẫu</DialogTitle>
                  <DialogDescription>Nhấn Esc để đóng.</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button>Đã hiểu</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="secondary">Mở bảng trượt</Button>
              </SheetTrigger>
              <SheetContent side="bottom">
                <SheetHeader>
                  <SheetTitle>Bảng trượt mẫu</SheetTitle>
                  <SheetDescription>Trượt lên từ cạnh dưới.</SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ô nhập và khung chờ</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="preview-name">Tên phòng</Label>
              <Input id="preview-name" placeholder="Ví dụ: Phòng khách" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="preview-error">Chiều rộng (cm)</Label>
              <Input
                id="preview-error"
                defaultValue="-5"
                aria-invalid
                aria-describedby="preview-error-message"
              />
              <p
                id="preview-error-message"
                className="text-label text-danger-strong"
              >
                Chiều rộng phải lớn hơn 0.
              </p>
            </div>
            <Skeleton className="h-11 w-full" />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
