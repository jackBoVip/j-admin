{{- define "j-admin-backend.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "j-admin-backend.fullname" -}}
{{- if .Values.fullnameOverride -}}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" -}}
{{- else -}}
{{- printf "%s-%s" .Release.Name (include "j-admin-backend.name" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{- define "j-admin-backend.serviceFullname" -}}
{{- printf "%s-%s" (include "j-admin-backend.fullname" .root) .name | trunc 63 | trimSuffix "-" -}}
{{- end -}}
