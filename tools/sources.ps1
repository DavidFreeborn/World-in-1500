# Optional. Public-domain raw data for the local atlas and material compilers.
$ErrorActionPreference = 'Stop'
New-Item -Force -ItemType Directory .cache | Out-Null
function Get-AtlasSource([string]$url,[string]$destination) {
  if (Test-Path -LiteralPath ".cache/$destination") {return}
  Write-Output $destination
  Invoke-WebRequest -UserAgent 'World-in-1500/1.0 (DavidFreeborn/World-in-1500)' -Uri $url -OutFile ".cache/$destination" -MaximumRetryCount 2
}
foreach ($layer in 'ne_50m_land','ne_50m_lakes','ne_50m_rivers_lake_centerlines'){
  Get-AtlasSource "https://naturalearth.s3.amazonaws.com/50m_physical/$layer.zip" "$layer.zip"
}
Get-AtlasSource 'https://naturalearth.s3.amazonaws.com/10m_raster/SR_HR.zip' 'SR_HR.zip'
Get-AtlasSource 'https://api.polyhaven.com/assets?t=textures' 'textures.json'
Get-AtlasSource 'https://api.polyhaven.com/assets?t=hdris' 'sky.json'
foreach ($t in 'sandstone_cracks','marble_rock_01','fine_grained_wood','grey_plaster','grass_path_2','sandy_gravel','red_sandstone_pavement','sparse_grass','white_sandstone_blocks_02','belfast_open_field','epping_forest_02','qwantani_afternoon_puresky','kloofendal_38d_partly_cloudy_puresky','qwantani_sunset_puresky') {
  Get-AtlasSource "https://api.polyhaven.com/files/$t" "$t.json"
  $data = Get-Content -Raw ".cache/$t.json" | ConvertFrom-Json
  if ($t.EndsWith('puresky') -or $t -in 'belfast_open_field','epping_forest_02') {
    Get-AtlasSource $data.hdri.'4k'.hdr.url "$t.hdr"
  } else {
    foreach ($suffix in 'Diffuse','nor_gl') {
      Get-AtlasSource $data.$suffix.'1k'.jpg.url "$t-$suffix.jpg"
    }
  }
}
