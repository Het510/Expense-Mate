Add-Type -AssemblyName System.Drawing

$assetsDir = "D:\Assignments\Expense-Tracker\frontend\assets"
$brandingDir = "D:\Assignments\Expense-Tracker\frontend\assets\branding"

function Draw-WalletLogo {
    param(
        [System.Drawing.Graphics]$g,
        [float]$cx,
        [float]$cy,
        [float]$size,
        [bool]$drawBackground = $false
    )

    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

    $scale = $size / 512.0

    # Draw rounded rect background if requested
    if ($drawBackground) {
        $bgRect = [System.Drawing.RectangleF]::new($cx - $size/2, $cy - $size/2, $size, $size)
        $bgBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
            $bgRect,
            [System.Drawing.ColorTranslator]::FromHtml("#1E293B"),
            [System.Drawing.ColorTranslator]::FromHtml("#0F172A"),
            45.0
        )
        $bgPath = [System.Drawing.Drawing2D.GraphicsPath]::new()
        $corner = 120.0 * $scale
        $bgPath.AddArc($bgRect.X, $bgRect.Y, $corner, $corner, 180, 90)
        $bgPath.AddArc($bgRect.Right - $corner, $bgRect.Y, $corner, $corner, 270, 90)
        $bgPath.AddArc($bgRect.Right - $corner, $bgRect.Bottom - $corner, $corner, $corner, 0, 90)
        $bgPath.AddArc($bgRect.X, $bgRect.Bottom - $corner, $corner, $corner, 90, 90)
        $bgPath.CloseFigure()
        $g.FillPath($bgBrush, $bgPath)
    }

    # Credit card peeking from top
    $cardBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
        [System.Drawing.PointF]::new($cx - 100*$scale, $cy - 140*$scale),
        [System.Drawing.PointF]::new($cx + 100*$scale, $cy - 50*$scale),
        [System.Drawing.ColorTranslator]::FromHtml("#3B82F6"),
        [System.Drawing.ColorTranslator]::FromHtml("#1D4ED8")
    )
    $cardPath = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $cardW = 240.0 * $scale
    $cardH = 120.0 * $scale
    $cardX = $cx - $cardW/2.0
    $cardY = $cy - 145.0 * $scale
    $cRadius = 24.0 * $scale
    $cardPath.AddArc($cardX, $cardY, $cRadius, $cRadius, 180, 90)
    $cardPath.AddArc($cardX + $cardW - $cRadius, $cardY, $cRadius, $cRadius, 270, 90)
    $cardPath.AddArc($cardX + $cardW - $cRadius, $cardY + $cardH - $cRadius, $cRadius, $cRadius, 0, 90)
    $cardPath.AddArc($cardX, $cardY + $cardH - $cRadius, $cRadius, $cRadius, 90, 90)
    $cardPath.CloseFigure()
    
    # Save graphics state for card rotation
    $state = $g.Save()
    $g.TranslateTransform($cx, $cy - 85*$scale)
    $g.RotateTransform(-5.0)
    $g.TranslateTransform(-$cx, -($cy - 85*$scale))
    $g.FillPath($cardBrush, $cardPath)
    
    # Card chip
    $chipBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml("#F59E0B"))
    $g.FillRectangle($chipBrush, $cx - 90*$scale, $cy - 110*$scale, 35*$scale, 28*$scale)
    $g.Restore($state)

    # Main Wallet Body
    $walletW = 310.0 * $scale
    $walletH = 260.0 * $scale
    $walletX = $cx - $walletW/2.0
    $walletY = $cy - 90.0 * $scale
    $wRadius = 40.0 * $scale

    $walletBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
        [System.Drawing.PointF]::new($walletX, $walletY),
        [System.Drawing.PointF]::new($walletX + $walletW, $walletY + $walletH),
        [System.Drawing.ColorTranslator]::FromHtml("#1E3A8A"), # Deep Indigo
        [System.Drawing.ColorTranslator]::FromHtml("#0F172A")  # Midnight Navy
    )
    $walletPen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml("#3B82F6"), 4.0 * $scale)

    $walletPath = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $walletPath.AddArc($walletX, $walletY, $wRadius, $wRadius, 180, 90)
    $walletPath.AddArc($walletX + $walletW - $wRadius, $walletY, $wRadius, $wRadius, 270, 90)
    $walletPath.AddArc($walletX + $walletW - $wRadius, $walletY + $walletH - $wRadius, $wRadius, $wRadius, 0, 90)
    $walletPath.AddArc($walletX, $walletY + $walletH - $wRadius, $wRadius, $wRadius, 90, 90)
    $walletPath.CloseFigure()

    $g.FillPath($walletBrush, $walletPath)
    $g.DrawPath($walletPen, $walletPath)

    # Wallet fold stitch line
    $stitchPen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml("#1D4ED8"), 2.5 * $scale)
    $g.DrawLine($stitchPen, $walletX + 15*$scale, $cy - 10*$scale, $walletX + $walletW - 15*$scale, $cy - 10*$scale)

    # Financial Growth Chart Bars on Wallet Face
    $barW = 20.0 * $scale
    $bRadius = 6.0 * $scale
    
    $bar1Brush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(120, 59, 130, 246))
    $bar2Brush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(160, 59, 130, 246))
    $bar3Brush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(210, 16, 185, 129))

    $g.FillRectangle($bar1Brush, $cx - 85*$scale, $cy + 60*$scale, $barW, 55*$scale)
    $g.FillRectangle($bar2Brush, $cx - 45*$scale, $cy + 25*$scale, $barW, 90*$scale)
    $g.FillRectangle($bar3Brush, $cx - 5*$scale,  $cy - 15*$scale, $barW, 130*$scale)

    # Growth Trendline / Curve (Emerald Green -> Mint)
    $curvePen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml("#10B981"), 12.0 * $scale)
    $curvePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $curvePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round

    $pts = @(
        [System.Drawing.PointF]::new($cx - 85*$scale, $cy + 75*$scale),
        [System.Drawing.PointF]::new($cx - 45*$scale, $cy + 45*$scale),
        [System.Drawing.PointF]::new($cx - 5*$scale,  $cy + 5*$scale),
        [System.Drawing.PointF]::new($cx + 65*$scale, $cy - 50*$scale)
    )
    $g.DrawCurve($curvePen, $pts)

    # Growth Arrow Head
    $arrowBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml("#34D399"))
    $arrowHead = @(
        [System.Drawing.PointF]::new($cx + 90*$scale, $cy - 68*$scale),
        [System.Drawing.PointF]::new($cx + 50*$scale, $cy - 68*$scale),
        [System.Drawing.PointF]::new($cx + 68*$scale, $cy - 30*$scale)
    )
    $g.FillPolygon($arrowBrush, $arrowHead)

    # Sparkle of Success
    $sparkleBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::White)
    $g.FillEllipse($sparkleBrush, $cx + 72*$scale, $cy - 55*$scale, 8*$scale, 8*$scale)

    # Wallet Clasp
    $claspBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml("#1E293B"))
    $claspPen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml("#475569"), 2.0 * $scale)
    $claspRect = [System.Drawing.RectangleF]::new($cx + $walletW/2.0 - 55*$scale, $cy + 20*$scale, 65*$scale, 55*$scale)
    $claspPath = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $claspPath.AddArc($claspRect.X, $claspRect.Y, 15*$scale, 15*$scale, 180, 90)
    $claspPath.AddArc($claspRect.Right - 28*$scale, $claspRect.Y, 28*$scale, 28*$scale, 270, 90)
    $claspPath.AddArc($claspRect.Right - 28*$scale, $claspRect.Bottom - 28*$scale, 28*$scale, 28*$scale, 0, 90)
    $claspPath.AddArc($claspRect.X, $claspRect.Bottom - 15*$scale, 15*$scale, 15*$scale, 90, 90)
    $claspPath.CloseFigure()
    $g.FillPath($claspBrush, $claspPath)
    $g.DrawPath($claspPen, $claspPath)

    # Emerald jewel / clasp dot
    $dotBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml("#10B981"))
    $g.FillEllipse($dotBrush, $cx + $walletW/2.0 - 15*$scale, $cy + 37*$scale, 18*$scale, 18*$scale)
    $dotCore = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::White)
    $g.FillEllipse($dotCore, $cx + $walletW/2.0 - 10*$scale, $cy + 42*$scale, 8*$scale, 8*$scale)
}

Write-Host "🎨 1. Generating App Icon (1024x1024)..."
$iconBmp = [System.Drawing.Bitmap]::new(1024, 1024)
$iconG = [System.Drawing.Graphics]::FromImage($iconBmp)
# Full gradient background
$iconBgBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.Rectangle]::new(0, 0, 1024, 1024),
    [System.Drawing.ColorTranslator]::FromHtml("#1E293B"),
    [System.Drawing.ColorTranslator]::FromHtml("#0F172A"),
    45.0
)
$iconG.FillRectangle($iconBgBrush, 0, 0, 1024, 1024)
Draw-WalletLogo -g $iconG -cx 512 -cy 512 -size 860 -drawBackground $false
$iconBmp.Save("$assetsDir\icon.png", [System.Drawing.Imaging.ImageFormat]::Png)
$iconBmp.Save("$brandingDir\app-icon.png", [System.Drawing.Imaging.ImageFormat]::Png)
$iconG.Dispose()
$iconBmp.Dispose()

Write-Host "🎨 2. Generating Android Adaptive Foreground (1024x1024 with transparency & safe zone)..."
$adaptFgBmp = [System.Drawing.Bitmap]::new(1024, 1024)
$adaptFgG = [System.Drawing.Graphics]::FromImage($adaptFgBmp)
$adaptFgG.Clear([System.Drawing.Color]::Transparent)
# In Android adaptive icons, safe zone is center 66% (diameter ~680px)
Draw-WalletLogo -g $adaptFgG -cx 512 -cy 512 -size 640 -drawBackground $false
$adaptFgBmp.Save("$assetsDir\adaptive-icon.png", [System.Drawing.Imaging.ImageFormat]::Png)
$adaptFgBmp.Save("$brandingDir\adaptive-icon-foreground.png", [System.Drawing.Imaging.ImageFormat]::Png)
$adaptFgG.Dispose()
$adaptFgBmp.Dispose()

Write-Host "🎨 3. Generating Android Adaptive Background (1024x1024)..."
$adaptBgBmp = [System.Drawing.Bitmap]::new(1024, 1024)
$adaptBgG = [System.Drawing.Graphics]::FromImage($adaptBgBmp)
$adaptBgBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.Rectangle]::new(0, 0, 1024, 1024),
    [System.Drawing.ColorTranslator]::FromHtml("#172554"), # Midnight Navy
    [System.Drawing.ColorTranslator]::FromHtml("#0F172A"), # Deep Dark Navy
    45.0
)
$adaptBgG.FillRectangle($adaptBgBrush, 0, 0, 1024, 1024)
$adaptBgBmp.Save("$brandingDir\adaptive-icon-background.png", [System.Drawing.Imaging.ImageFormat]::Png)
$adaptBgG.Dispose()
$adaptBgBmp.Dispose()

Write-Host "🎨 4. Generating Splash Screen (1284x2778)..."
$splashBmp = [System.Drawing.Bitmap]::new(1284, 2778)
$splashG = [System.Drawing.Graphics]::FromImage($splashBmp)
$splashBgBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.Rectangle]::new(0, 0, 1284, 2778),
    [System.Drawing.ColorTranslator]::FromHtml("#172554"), # Midnight Navy
    [System.Drawing.ColorTranslator]::FromHtml("#0B1120"), # Deep Indigo Black
    90.0
)
$splashG.FillRectangle($splashBgBrush, 0, 0, 1284, 2778)

# Subtle background decorative radial aura
$auraBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(40, 38, 59, 155))
$splashG.FillEllipse($auraBrush, 1284/2 - 400, 2778/2 - 600, 800, 800)

# Draw Logo centered at y = 1150
Draw-WalletLogo -g $splashG -cx 642 -cy 1150 -size 480 -drawBackground $false

# App Name Typography
$titleFont = [System.Drawing.Font]::new("Segoe UI", 68, [System.Drawing.FontStyle]::Bold)
$mateFont  = [System.Drawing.Font]::new("Segoe UI", 68, [System.Drawing.FontStyle]::Bold)
$tagFont   = [System.Drawing.Font]::new("Segoe UI", 26, [System.Drawing.FontStyle]::Bold)

$whiteBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::White)
$emeraldBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml("#10B981"))
$tagBrush   = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml("#94A3B8"))

$strFormat = [System.Drawing.StringFormat]::new()
$strFormat.Alignment = [System.Drawing.StringAlignment]::Center

# "ExpenseMate"
$splashG.DrawString("Expense", $titleFont, $whiteBrush, 520, 1420, $strFormat)
$splashG.DrawString("Mate", $mateFont, $emeraldBrush, 755, 1420, $strFormat)

# Tagline: "Track Smart. Save More."
$splashG.DrawString("TRACK SMART. SAVE MORE.", $tagFont, $tagBrush, 642, 1530, $strFormat)

# Bottom credit line
$creditFont = [System.Drawing.Font]::new("Segoe UI", 18, [System.Drawing.FontStyle]::Regular)
$creditBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml("#64748B"))
$splashG.DrawString("Personal Finance Management", $creditFont, $creditBrush, 642, 2550, $strFormat)

$splashBmp.Save("$assetsDir\splash.png", [System.Drawing.Imaging.ImageFormat]::Png)
$splashBmp.Save("$brandingDir\splash-screen.png", [System.Drawing.Imaging.ImageFormat]::Png)
$splashG.Dispose()
$splashBmp.Dispose()

Write-Host "🎨 5. Generating Favicon (64x64)..."
$favBmp = [System.Drawing.Bitmap]::new(64, 64)
$favG = [System.Drawing.Graphics]::FromImage($favBmp)
$favBgBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.Rectangle]::new(0, 0, 64, 64),
    [System.Drawing.ColorTranslator]::FromHtml("#1E293B"),
    [System.Drawing.ColorTranslator]::FromHtml("#0F172A"),
    45.0
)
$favG.FillRectangle($favBgBrush, 0, 0, 64, 64)
Draw-WalletLogo -g $favG -cx 32 -cy 32 -size 54 -drawBackground $false
$favBmp.Save("$assetsDir\favicon.png", [System.Drawing.Imaging.ImageFormat]::Png)
$favBmp.Save("$brandingDir\favicon.png", [System.Drawing.Imaging.ImageFormat]::Png)
$favG.Dispose()
$favBmp.Dispose()

Write-Host "🎨 6. Generating Brand Master Logo (900x240)..."
$logoBmp = [System.Drawing.Bitmap]::new(900, 240)
$logoG = [System.Drawing.Graphics]::FromImage($logoBmp)
$logoG.Clear([System.Drawing.Color]::Transparent)
Draw-WalletLogo -g $logoG -cx 120 -cy 120 -size 190 -drawBackground $true

$logoTitleFont = [System.Drawing.Font]::new("Segoe UI", 56, [System.Drawing.FontStyle]::Bold)
$logoTagFont   = [System.Drawing.Font]::new("Segoe UI", 18, [System.Drawing.FontStyle]::Bold)

$logoG.DrawString("Expense", $logoTitleFont, $whiteBrush, 240, 50)
$logoG.DrawString("Mate", $logoTitleFont, $emeraldBrush, 470, 50)
$logoG.DrawString("TRACK SMART. SAVE MORE.", $logoTagFont, $tagBrush, 245, 135)

$accentPen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml("#10B981"), 3.0)
$logoG.DrawLine($accentPen, 245, 175, 420, 175)

$logoBmp.Save("$brandingDir\logo.png", [System.Drawing.Imaging.ImageFormat]::Png)
$logoG.Dispose()
$logoBmp.Dispose()

Write-Host "✅ All branding assets successfully generated!"
