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
foreach ($t in 'sandstone_cracks','marble_rock_01','grass_ground','dirt_floor','aerial_grass_rock','coral_fort_wall_02','rock_face_04','rough_plaster_03','withered_grass','leafy_grass','forest_ground_05','red_laterite_soil_stones','gravelly_sand','dry_ground_rocks','aerial_ground_rock','worn_cracked_plaster','fine_grained_wood','grey_plaster','white_sandstone_blocks_02','qwantani_afternoon_puresky','kloofendal_38d_partly_cloudy_puresky','qwantani_sunset_puresky') {
  Get-AtlasSource "https://api.polyhaven.com/files/$t" "$t.json"
  $data = Get-Content -Raw ".cache/$t.json" | ConvertFrom-Json
  if ($t.EndsWith('puresky')) {
    Get-AtlasSource $data.hdri.'4k'.hdr.url "$t.hdr"
  } else {
    foreach ($suffix in 'Diffuse','nor_gl') {
      Get-AtlasSource $data.$suffix.'1k'.jpg.url "$t-$suffix.jpg"
    }
  }
}
foreach($name in 'pine_tree_01','island_tree_03'){
 $type = if ($name -eq 'pine_tree_01') {'twig'} else {'leaves'}
 foreach ($map in 'diff','alpha'){
   $file = $name+'_'+$type+'_'+$map+'_1k.jpg'
   Get-AtlasSource "https://dl.polyhaven.org/file/ph-assets/Models/jpg/1k/$name/$file" $file
 }
}

foreach ($t in 'sandstone_cracks','white_plaster_rough_01','rock_face_04','clay_floor_001','bark_brown_02','clay_plaster','mud_cracked_dry_03','withered_grass','brown_mud_dry') {
  Get-AtlasSource "https://api.polyhaven.com/files/$t" "$t.json"
  $data = Get-Content -Raw ".cache/$t.json" | ConvertFrom-Json
  foreach ($channel in 'Diffuse','Displacement','nor_gl'){
    Get-AtlasSource $data.$channel.'2k'.jpg.url "$t-$channel-2k.jpg"
  }
}
