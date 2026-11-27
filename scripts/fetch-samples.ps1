$ErrorActionPreference = "Continue"
$dest = "public\samples"
New-Item -ItemType Directory -Force -Path $dest | Out-Null
$images = @(
  @{ name = "hero.jpg";        id = "1600585154340-be6161a56a0c" },
  @{ name = "house-1.jpg";     id = "1560448204-e02f11c3d0e2" },
  @{ name = "house-2.jpg";     id = "1560518883-ce09059eeffa" },
  @{ name = "house-3.jpg";     id = "1512917774080-9991f1c4c750" },
  @{ name = "house-4.jpg";     id = "1600596542815-ffad4c1539a9" },
  @{ name = "house-5.jpg";     id = "1600607687939-ce8a6c25118c" },
  @{ name = "house-6.jpg";     id = "1600566753086-00f18fb6b3ea" },
  @{ name = "house-7.jpg";     id = "1600047509807-ba8f99d2cdde" },
  @{ name = "house-8.jpg";     id = "1570129477492-45c003edd2be" },
  @{ name = "house-9.jpg";     id = "1580587771525-78b9dba3b914" },
  @{ name = "house-10.jpg";    id = "1449844908441-8829872d2607" },
  @{ name = "house-11.jpg";    id = "1493809842364-78817add7ffb" },
  @{ name = "house-12.jpg";    id = "1522708323590-d24dbb6b0267" },
  @{ name = "interior-1.jpg";  id = "1600210492486-724fe5c67fb0" },
  @{ name = "interior-2.jpg";  id = "1616486338812-3dadae4b4ace" },
  @{ name = "interior-3.jpg";  id = "1600121848594-d8644e57abab" }
)
foreach ($img in $images) {
  $url = "https://images.unsplash.com/photo-$($img.id)?auto=format&fit=crop&w=1400&q=80"
  $out = Join-Path $dest $img.name
  try {
    Invoke-WebRequest -Uri $url -OutFile $out -TimeoutSec 45
    $size = (Get-Item $out).Length
    if ($size -lt 5000) { Remove-Item $out -Force; Write-Output "SMALL $($img.name) $size" }
    else { Write-Output "OK $($img.name) $size" }
  } catch {
    Write-Output "FAIL $($img.name)"
  }
}
